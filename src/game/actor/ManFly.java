package game.actor;

import edu.monash.fit2099.engine.actions.Action;
import edu.monash.fit2099.engine.actions.ActionList;
import edu.monash.fit2099.engine.actions.DoNothingAction;
import edu.monash.fit2099.engine.actors.Actor;
import edu.monash.fit2099.engine.actors.Behaviour;
import edu.monash.fit2099.engine.displays.Display;
import edu.monash.fit2099.engine.positions.GameMap;
import game.action.AttackAction;
import game.behaviours.FollowBehaviour;
import game.behaviours.WanderBehaviour;
import game.attributes.Status;
import game.behaviours.AttackBehaviour;
import game.weapon.intrinsicweapons.PoisonSting;

import java.util.TreeMap;

public class ManFly extends Actor {
    private TreeMap<Integer, Behaviour> behaviours = new TreeMap<>();

    private static final int FIRST_PRIORITY = 997;

    private static final int SECOND_PRIORITY = 998;
    private static final int THIRD_PRIORITY = 999;


    public ManFly(){
        super("Man Fly", '%', 50);
        this.behaviours.put(THIRD_PRIORITY, new WanderBehaviour());
        this.behaviours.put(FIRST_PRIORITY, new AttackBehaviour());
        this.setIntrinsicWeapon(new PoisonSting());
        this.addCapability(Status.POISON_RESISTANT);
    }

    @Override
    public Action playTurn(ActionList actions, Action lastAction, GameMap map, Display display) {
        if (this.hasCapability(Status.STUNNED)) {
            return new DoNothingAction();
        }


        for (Behaviour behaviour : behaviours.values()) {
            Action action = behaviour.getAction(this, map);
            if(action != null)
                return action;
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
            this.behaviours.put(THIRD_PRIORITY, new WanderBehaviour());
            this.behaviours.put(FIRST_PRIORITY, new AttackBehaviour());
            if (otherActor.hasCapability(Status.HOSTILE_TO_ENEMY)) {
                actions.add(new AttackAction(this, direction));
                this.behaviours.put(SECOND_PRIORITY, new FollowBehaviour(otherActor));

            }

            return actions;
        }}
        }
