package game.weapon.intrinsicweapons;

import edu.monash.fit2099.engine.actors.Actor;
import edu.monash.fit2099.engine.displays.Display;
import edu.monash.fit2099.engine.positions.Exit;
import edu.monash.fit2099.engine.positions.GameMap;
import edu.monash.fit2099.engine.positions.Location;
import edu.monash.fit2099.engine.weapons.IntrinsicWeapon;
import game.attributes.Effect;
import game.item.Fire;
import game.weapon.weaponart.WeaponArt;

import java.util.Random;

/**
 * A class representing a foot
 * @author Jasmine Subroto
 */
public class Foot extends IntrinsicWeapon implements WeaponArt {

    Display display = new Display();

    /**
     * Constructor
     */
    public Foot() {
        super(100, "stomps", 5);
    }

    /**
     * This implementation initiates an attack where there is a ten percent chance it will explode
     * @param attacker the actor who performed the attack
     * @param target   the actor who is the target of the attack
     * @param map      the map on which the attack was executed
     * @return
     */
    @Override
    public String attack(Actor attacker, Actor target, GameMap map) {
        Fire fire = new Fire();

        // explosion attack
        if(new Random().nextInt(100) < 10){
            display.println(attacker + "'s stomp attack results in shockwave in the surrounding areas.");
            for (Exit exit : map.locationOf(attacker).getExits()) {
                Location destination = exit.getDestination();

                if (destination.containsAnActor()) {
                    destination.getActor().hurt(50);
                }

                if(destination.getGround().hasCapability(Effect.BURN)){
                    destination.addItem(fire);
                }
            }
        }

        // stomp attack
        Random rand = new Random();
        if (!(rand.nextInt(100) < this.hitRate)) {
            return attacker + " misses " + target + ".";
        }

        target.hurt(damage);

        return String.format("%s %s %s for %d damage", attacker, verb, target, damage);
    }

    /**
     * This implementation allows the actor to perform the attack
     * @param attacker the actor who performed the attack
     * @param target   the actor who is the target of the attack
     * @param map      the map on which the attack was executed
     */
    @Override
    public void perform(Actor attacker, Actor target, GameMap map) {
        String result = attack(attacker, target, map);
        display.println(result);
    }
}