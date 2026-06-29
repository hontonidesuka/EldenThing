package game.actor;

import edu.monash.fit2099.engine.actions.Action;
import edu.monash.fit2099.engine.actions.ActionList;
import edu.monash.fit2099.engine.actions.DoNothingAction;
import edu.monash.fit2099.engine.actions.MoveActorAction;
import edu.monash.fit2099.engine.actors.Actor;
import edu.monash.fit2099.engine.actors.Behaviour;
import edu.monash.fit2099.engine.displays.Display;
import edu.monash.fit2099.engine.positions.GameMap;
import edu.monash.fit2099.engine.positions.Location;
import game.action.AttackAction;
import game.attributes.Status;
import game.behaviours.AttackBehaviour;
import game.behaviours.FollowBehaviour;
import game.behaviours.WanderBehaviour;
import game.divinethings.*;
import game.item.RemembranceDancingLion;
import game.maps.BeluratMap;
import game.maps.GateItem;

import game.weapon.intrinsicweapons.Bite;

import java.util.ArrayList;

import java.util.Map;
import java.util.Random;
import java.util.TreeMap;

public class DancingLion extends Actor {
    Display display = new Display();
    private TreeMap<Integer, Behaviour> behaviours = new TreeMap<>();
    private static final int FIRST_PRIORITY = 997;
    private static final int SECOND_PRIORITY = 998;
    private ArrayList<Transition<DivinePower>> transitions = new ArrayList<>();
    private GameMap returnWhenUnconcious;

    /**
     * Dancing lion  constructor
     *
     * @param map
     */
    public DancingLion(GameMap map){
        super("Dancing Lion", 'S', 10000);
        returnWhenUnconcious = map;
        this.setIntrinsicWeapon(new Bite());

        this.behaviours.put(SECOND_PRIORITY, new WanderBehaviour());
        this.behaviours.put(FIRST_PRIORITY, new AttackBehaviour());
    }

    /**
     * Select and return an action to perform on the current turn.
     * @param actions    collection of possible Actions for this Actor
     * @param lastAction The Action this Actor took last turn. Can do interesting things in conjunction with Action.getNextAction()
     * @param map        the map containing the Actor
     * @param display    the I/O object to which messages may be written
     * @return either an action or does nothing if no actions are added
     */
    @Override
    public Action playTurn(ActionList actions, Action lastAction, GameMap map, Display display) {
        if (this.hasCapability(Status.STUNNED)) {
            return new DoNothingAction();
        }


        for (Behaviour behaviour : behaviours.values()) {
            Action action = behaviour.getAction(this, map);
            if (action != null) {
                return action;
            }
        }
        return new DoNothingAction();
        }

    @Override
    public ActionList allowableActions(Actor otherActor, String direction, GameMap map) {
        ActionList actions = new ActionList();
        if (this.hasCapability(Status.STUNNED)) {
            actions.add(new DoNothingAction());
            return actions;
        } else {
            if (otherActor.hasCapability(Status.HOSTILE_TO_ENEMY)) {
                actions.add(new AttackAction(this, direction));
                this.behaviours.put(SECOND_PRIORITY, new FollowBehaviour(otherActor));
            }

            return actions;
        }
        }

    /**
     * Method that can be executed when the actor is unconscious due to the action of another actor
     *
     * @param actor the perpetrator
     * @param map   where the actor fell unconscious
     * @return a string describing what happened when the actor is unconscious
     */
    @Override
    public String unconscious(Actor actor, GameMap map) {
        Location currentLocation = map.locationOf(this);
        int x = currentLocation.x();
        int y = currentLocation.y();
        map.at(x, y).addItem(new RemembranceDancingLion());
        display.println(this + " dropped a remembrance of Dancing Lion");
        map.removeActor(this);
        GateItem gateItem = new GateItem("Stage Front Gate", 'H', false);
        ActionList stageFrontList = new ActionList();
        if(returnWhenUnconcious.at(16, 5).containsAnActor()){
            display.println("Cannot move to Belurat, Tower Settlement as an actor is in spawning point ");
        }
        else{
            stageFrontList.add(new MoveActorAction(returnWhenUnconcious.at(16, 5), "to Belurat, Tower Settlement"));
        }
        gateItem.addSampleAction(stageFrontList);
        map.at(8,1).addItem(gateItem);
        return this + " met their demise in the hand of " + actor;
    }
}
